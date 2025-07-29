package com.business.cosmy.config;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import com.business.cosmy.entity.TwcUsers;
import com.business.cosmy.services.TwcUserService;
import com.business.cosmy.utils.JwtUtil;

import io.jsonwebtoken.ExpiredJwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthTokenFilter extends OncePerRequestFilter {

  @Autowired
  private JwtUtil jwtUtils;

  @Autowired
  private TwcUserService twcUserService;

  private static final Logger logger = LoggerFactory.getLogger(AuthTokenFilter.class);

//  @Override
//  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
//      throws ServletException, IOException {
//    try {
//      String jwt = parseJwt(request);
//      if (jwt != null && jwtUtils.validateJwtToken(jwt)) {
//        String username = jwtUtils.getUserNameFromJwtToken(jwt);
//        // System.out.println("usernameddddddddd " + username);
//        // UserDetails userDetails = userDetailsService.loadUserByUsername(username);
//        List<TwcUsers> customers = twcUserService.findByEmpIdAndFlagDel(username);
//        //Customers customer = customers.isPresent();
//        // UsernamePasswordAuthenticationToken authentication = new
//        // UsernamePasswordAuthenticationToken(
//        // userDetails,
//        // null,
//        // userDetails.getAuthorities());
//
//        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
//          customers,
//            null);
//        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
//
//        SecurityContextHolder.getContext().setAuthentication(authentication);
//      }
//    } catch (Exception e) {
//      logger.error("Cannot set user authentication: {}", e);
//    }
//
//    filterChain.doFilter(request, response);
//  }
  
  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    try {
      String jwt = parseJwt(request);
      if (jwt != null) {
        jwtUtils.validateJwtToken(jwt); // ถ้า expired จะ throw exception
        String username = jwtUtils.getUserNameFromJwtToken(jwt);
        List<TwcUsers> customers = twcUserService.findByEmpIdAndFlagDel(username);

        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
              customers,
                null);
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

        SecurityContextHolder.getContext().setAuthentication(authentication);
      }
      filterChain.doFilter(request, response);
    } catch (ExpiredJwtException e) {
      logger.error("JWT token expired: {}", e.getMessage());
      response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "JWT Token Expired");
      return;
    } catch (Exception e) {
      logger.error("Cannot set user authentication: {}", e);
      response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized");
      return;
    }
  }

  private String parseJwt(HttpServletRequest request) {
    String headerAuth = request.getHeader("Authorization");

    if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
      return headerAuth.substring(7);
    }

    return null;
  }

}
